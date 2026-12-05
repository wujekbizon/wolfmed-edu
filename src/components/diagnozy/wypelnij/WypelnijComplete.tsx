'use client'

import { CheckCircle2, LoaderCircle, RotateCcw } from 'lucide-react'
import Button from '@/components/ui/Button'

export default function WypelnijComplete({
  completed,
  submitting,
  disabled,
  onComplete,
  onPracticeAgain,
}: {
  completed: boolean
  submitting: boolean
  disabled: boolean
  onComplete: () => void
  onPracticeAgain: () => void
}) {
  if (completed) {
    return (
      <div aria-live="polite" className="flex flex-wrap items-center justify-center gap-3 sm:justify-between">
        <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          Diagnoza ukończona
        </p>
        <Button className="w-full sm:w-auto" variant="secondary" onClick={onPracticeAgain}>
          <RotateCcw className="w-4 h-4" />
          Ćwicz ponownie
        </Button>
      </div>
    )
  }

  return (
    <div aria-live="polite" className="flex flex-wrap items-center justify-center gap-3 sm:justify-end">
      {disabled && (
        <p className="text-center text-xs text-zinc-600 sm:mr-auto sm:text-left">
          Wypełnij wszystkie pola przewodnika, aby ukończyć diagnozę.
        </p>
      )}
      <Button className="w-full whitespace-normal sm:w-auto" onClick={onComplete} disabled={disabled || submitting}>
        {submitting && <LoaderCircle className="w-4 h-4 animate-spin" />}
        Oznacz jako ukończone
      </Button>
    </div>
  )
}
