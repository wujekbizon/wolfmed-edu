'use client'

import { useEffect } from 'react'
import { PRICING_ANCHOR } from '@/constants/pricingAnchor'

export default function PricingHashScroller() {
  useEffect(() => {
    const anchor = window.location.hash.slice(1)
    if (anchor !== PRICING_ANCHOR) return
    const target = document.getElementById(anchor)
    if (!target) return
    const align = () => target.scrollIntoView({ block: 'start', behavior: 'instant' })
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(align) })
    if (document.readyState !== 'complete') window.addEventListener('load', align, { once: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('load', align)
    }
  }, [])
  return null
}
