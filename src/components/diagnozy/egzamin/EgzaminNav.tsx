'use client'

import Button from '@/components/ui/Button'
import { ArrowLeft, ArrowRight, LoaderCircle } from 'lucide-react'

export default function EgzaminNav({
  stepIndex,
  stepCount,
  isLast,
  submitting,
  onBack,
  onNext,
  onSubmit,
}: {
  stepIndex: number
  stepCount: number
  isLast: boolean
  submitting: boolean
  onBack: () => void
  onNext: () => void
  onSubmit: () => void
}) {
  return (
    <nav aria-label="Nawigacja egzaminu" className="sticky bottom-0 z-20 mt-5 flex items-center justify-between gap-1 sm:gap-3 border-t border-[#e5dce9] bg-white/95 px-1 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] sm:px-2 backdrop-blur-md">
      <Button className="max-sm:px-2 max-sm:text-sm" variant="secondary" onClick={onBack} disabled={stepIndex === 0 || submitting}>
        <ArrowLeft size={16} /> Wstecz
      </Button>
      <span className="text-xs tabular-nums text-zinc-600">{stepIndex + 1} / {stepCount}</span>
      <Button className="max-sm:px-2 max-sm:text-sm" onClick={isLast ? onSubmit : onNext} disabled={submitting}>
        {submitting && <LoaderCircle size={16} className="animate-spin" />}
        {isLast ? 'Sprawdź' : 'Dalej'}
        {!isLast && <ArrowRight size={16} />}
      </Button>
    </nav>
  )
}
