'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, X } from 'lucide-react'
import WolfekBannerPortrait from '@/components/wolfek/WolfekBannerPortrait'
import { useWolfekGaze } from '@/hooks/useWolfekGaze'
import { useHomeBannerAnimation } from '@/hooks/useHomeBannerAnimation'
import HomeBannerOffers from './HomeBannerOffers'

export default function HomeNewYearBanner() {
  const [portraitReady, setPortraitReady] = useState(false)
  const [following, setFollowing] = useState(false)
  const eyes = useWolfekGaze()
  const { animation, ambientMotion, closing, dismissed, entered, reduceMotion, close } = useHomeBannerAnimation()

  if (dismissed) return null

  return (
    <motion.aside initial={{ x: '100vw' }} animate={animation} inert={closing} aria-label="Oferta noworoczna" onPointerMove={(event) => {
      if (event.pointerType !== 'mouse') return
      if (!following) setFollowing(true)
      eyes.follow(event)
    }} onPointerLeave={() => {
      setFollowing(false)
      eyes.reset()
    }} className="sticky top-20 z-40 mt-3 w-[calc(100%_-_1.5rem)] max-w-4xl shrink-0 border border-[#a8b2c2] ring-1 ring-[#515d70] bg-[radial-gradient(ellipse_at_8%_0%,rgba(148,163,184,0.14),transparent_48%),linear-gradient(115deg,#111827_0%,#1b2438_52%,#29243e_100%)] p-3 text-white shadow-md shadow-slate-950/20 sm:mt-5 sm:w-[calc(100%_-_3rem)] sm:p-4 md:pr-10 md:shadow-xl">
      <button type="button" onClick={close} aria-label="Zamknij ofertę noworoczną" className="absolute right-2 top-2 rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 md:gap-x-5 md:gap-y-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-300/15 text-amber-300 sm:flex">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-amber-200">Oferta noworoczna</p>
              <p className="text-lg font-semibold sm:text-2xl">Nowy rok, nowa wiedza</p>
            </div>
          </div>
          <p className="col-span-2 text-sm text-slate-300 md:col-span-1 md:col-start-1 md:row-start-2">Przygotuj się do egzaminów z kursem Basic w niższej cenie.</p>
        <HomeBannerOffers />
        <motion.div initial={{ opacity: 0, scale: .75 }} animate={entered ? { opacity: 1, scale: 1 } : { opacity: 0, scale: .75 }} transition={{ duration: reduceMotion ? 0 : .18, ease: 'easeOut' }} onAnimationComplete={() => { if (entered) setPortraitReady(true) }} className="col-start-2 row-start-1 mr-4 mb-6 h-16 w-16 sm:h-20 sm:w-20 md:row-span-3 md:mr-0 md:h-32 md:w-32 lg:h-36 lg:w-36">
          {entered && <WolfekBannerPortrait speaking={portraitReady} avatarRef={eyes.avatar} gaze={eyes.gaze} following={following} ambientMotion={ambientMotion} />}
        </motion.div>
      </div>
    </motion.aside>
  )
}
