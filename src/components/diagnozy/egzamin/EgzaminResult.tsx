'use client'

import Button from '@/components/ui/Button'
import { RotateCcw } from 'lucide-react'
import EgzaminScoreCard from '@/components/diagnozy/egzamin/EgzaminScoreCard'
import EgzaminResultStep from '@/components/diagnozy/egzamin/EgzaminResultStep'
import type { DiagnozyExamResult } from '@/types/diagnozyTypes'

export default function EgzaminResult({
  result,
  timeSpent,
  onRetry,
}: {
  result: DiagnozyExamResult
  timeSpent: number
  onRetry: () => void
}) {
  return (
    <div aria-live="polite" className="flex flex-col gap-6">
      <EgzaminScoreCard
        score={result.score}
        passed={result.passed}
        timeSpent={timeSpent}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-zinc-800">Ocena poszczególnych kroków</h2>
        <Button onClick={onRetry}><RotateCcw size={16} /> Spróbuj ponownie</Button>
      </div>
      <div className="flex flex-col gap-3">
        {result.steps.map((step) => (
          <EgzaminResultStep
            key={step.field}
            step={step}
            uzasadnienia={result.uzasadnienia}
          />
        ))}
      </div>
    </div>
  )
}
