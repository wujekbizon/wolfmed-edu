'use client'

import { Minus, Plus, RotateCcw } from 'lucide-react'
import { MANNEQUIN_VIEWS, MANNEQUIN_VIEW_KEYS } from '@/constants/mannequinViews'
import type { MannequinViewKey } from '@/types/mannequinTypes'

const iconButtonClass =
  'size-10 rounded-xl bg-white/80 ring-1 ring-zinc-900/[0.06] text-zinc-500 backdrop-blur-md ' +
  'flex items-center justify-center transition-all cursor-pointer hover:text-zinc-700 ' +
  'hover:ring-zinc-900/[0.12] shadow-[0_1px_2px_rgba(16,24,40,0.04)] ' +
  'disabled:opacity-30 disabled:cursor-not-allowed'

export default function MannequinViewControls({
  view,
  canZoomIn,
  canZoomOut,
  onSetView,
  onZoomIn,
  onZoomOut,
  onReset,
}: {
  view: MannequinViewKey
  canZoomIn: boolean
  canZoomOut: boolean
  onSetView: (view: MannequinViewKey) => void
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e5dce9] bg-white px-4 py-3">
      <div className="order-2 ml-auto flex gap-1.5">
        <button
          type="button"
          onClick={onZoomIn}
          disabled={!canZoomIn}
          aria-label="Przybliż"
          className={iconButtonClass}
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          disabled={!canZoomOut}
          aria-label="Oddal"
          className={iconButtonClass}
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="Resetuj widok"
          className={iconButtonClass}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {MANNEQUIN_VIEW_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onSetView(key)}
            aria-pressed={view === key}
            className={`min-h-10 rounded-lg px-2.5 text-xs font-medium ring-1 transition-colors ${view === key ? 'bg-[#efe8f4] text-[#5c456f] ring-[#cbb9dc]' : 'bg-white/80 text-zinc-600 ring-zinc-900/10 hover:text-zinc-800'}`}
          >
            {MANNEQUIN_VIEWS[key].label}
          </button>
        ))}
      </div>
    </div>
  )
}
