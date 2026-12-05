'use client'

import { useId, useState } from 'react'
import { backRegions, frontRegions, profileRegions } from '@/constants/mannequinRegions'
import { MANNEQUIN_VIEWS } from '@/constants/mannequinViews'
import type { MannequinViewKey } from '@/types/mannequinTypes'
import type { BodyZone } from '@/types/diagnozyTypes'
import MannequinViewControls from './mannequin/MannequinViewControls'
import MannequinZone from './mannequin/MannequinZone'

export default function WykonanieMannequinPanel({ selectedZone, onAssign }: {
  selectedZone: BodyZone | null
  onAssign: (zone: BodyZone) => void
}) {
  const [view, setView] = useState<MannequinViewKey>('front')
  const [zoom, setZoom] = useState(1)
  const gradient = useId()
  const regions = view === 'front' ? frontRegions : view === 'back' ? backRegions : profileRegions
  const globalSelection = selectedZone === 'skora' || selectedZone === 'cale-cialo'
  return (
    <div className="min-w-0 bg-linear-to-b from-white to-[#fbf9fc]">
      <div className="h-[clamp(12rem,48svh,30rem)] overflow-auto py-2">
        <svg viewBox="0 0 200 350" style={{ height: zoom * 100 + '%' }} className="mx-auto block max-w-full" role="group" aria-label={`Fantom pacjenta — ${MANNEQUIN_VIEWS[view].label}`}>
          <defs>
            <linearGradient id={gradient} x2="1" y2=".2" gradientUnits="objectBoundingBox">
              <stop stopColor="#c6afa2" /><stop offset=".45" stopColor="#f4e3d6" /><stop offset="1" stopColor="#d1b6a6" />
            </linearGradient>
          </defs>
          <ellipse cx="100" cy="339" rx="38" ry="3" fill="#ddd9d7" />
          <g transform={view === 'left' ? 'translate(200 0) scale(-1 1)' : undefined} fill={globalSelection ? '#fda4af' : `url(#${gradient})`} stroke="#947d70" strokeWidth=".85" strokeLinejoin="round">
            {regions.map((region) => <MannequinZone key={region.zone} region={region} selected={selectedZone === region.zone} assign={onAssign} />)}
          </g>
        </svg>
      </div>
      <MannequinViewControls view={view} canZoomIn={zoom < 2} canZoomOut={zoom > 0.75} onSetView={setView}
        onZoomIn={() => setZoom(value => Math.min(2, value + .25))}
        onZoomOut={() => setZoom(value => Math.max(.75, value - .25))}
        onReset={() => { setZoom(1); setView('front') }} />
    </div>
  )
}
