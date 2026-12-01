'use client'

import { Check } from 'lucide-react'
import type { DiagnozyExamStep } from '@/types/diagnozyTypes'

// Exam option cards: no feedback, no reveals — grading happens on submit.
export default function EgzaminStep({
  step,
  chosen,
  onToggle,
}: {
  step: DiagnozyExamStep
  chosen: string[]
  onToggle: (option: string) => void
}) {
  return (
    <div className="rounded-2xl border border-[#e5dce9] bg-white p-4 shadow-sm sm:p-6" role="group" aria-label={step.label}>
      <p className="text-lg font-semibold leading-snug text-zinc-800 mb-2">{step.prompt}</p>
      <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 mb-4" aria-live="polite">
        {step.multi
          ? `Wiele odpowiedzi · wybrano ${chosen.length}`
          : 'Jedna odpowiedź'}
      </p>

      <div className="flex flex-col gap-2">
        {step.options.map((option) => {
          const isChosen = chosen.includes(option)
          return (
            <label
              key={option}
              className={`relative flex items-start gap-3 p-3.5 rounded-2xl cursor-pointer ring-1
                has-focus-visible:outline-2 has-focus-visible:outline-purple-700 transition-colors
                ${
                  isChosen
                    ? 'bg-[#f3edf8] ring-[#baa4ca]'
                    : 'bg-white ring-zinc-900/[0.06] hover:ring-zinc-900/[0.12] hover:shadow-[0_12px_24px_-16px_rgba(16,24,40,0.2)]'
                }`}
            >
              <input
                type={step.multi ? 'checkbox' : 'radio'}
                name={`exam-step-${step.field}`}
                checked={isChosen}
                onChange={() => onToggle(option)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={`mt-0.5 w-5 h-5 shrink-0 flex items-center justify-center transition-all
                  ${step.multi ? 'rounded-md' : 'rounded-full'}
                  ${
                    isChosen
                      ? 'bg-[#725585] text-white'
                      : 'bg-zinc-50 ring-1 ring-zinc-900/[0.08]'
                  }`}
              >
                {isChosen && <Check className="w-3.5 h-3.5" />}
              </span>
              <span className="text-sm leading-relaxed text-zinc-700 min-w-0">{option}</span>
            </label>
          )
        })}
      </div>
    </div>
  )
}
