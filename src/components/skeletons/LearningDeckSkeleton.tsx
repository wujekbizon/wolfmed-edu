'use client'

import Card from '@/components/ui/Card'
import LearningDeckLayout from '@/components/learning/LearningDeckLayout'
import { useSettingsStore } from '@/store/useSettingsStore'
import type { LearningDeckProps } from '@/types/learningUiTypes'

export default function LearningDeckSkeleton({ userId, premium }: Pick<LearningDeckProps, 'userId' | 'premium'>) {
  const wolfekHidden = useSettingsStore((state) => state.practiceCompanionHidden[userId] ?? false)

  return <LearningDeckLayout premium={premium} wolfekHidden={wolfekHidden} loading
    header={<div className="learning-deck-header">
      <div className="w-full max-w-[30rem] space-y-3 sm:w-3/5">
        <div className="h-3 w-32 rounded bg-[#e8d9eb]" />
        <div className="h-9 w-4/5 rounded-md bg-[#e4dbe9] sm:h-10" />
        <div className="h-5 w-full rounded bg-[#eee8f0]" />
      </div>
      <div className="ml-auto h-9 w-24 rounded-full bg-white/80" />
    </div>}>
      <div className="learning-card-toolbar">
        <div className="learning-card-filters">
          {[0, 1, 2, 3].map((index) => <div key={index} className="h-[38px] w-full rounded-full border border-[#e7e2eb] bg-white/80 sm:w-24" />)}
        </div>
        <div className="learning-search-field">
          <div className="h-11 rounded-2xl border border-[#e5dfea] bg-white/80" />
        </div>
      </div>
      {[0, 1].map((card) => <div key={card} className="learning-card" data-active={card === 0}>
        <Card className="space-y-4 rounded-3xl p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <div className="size-6 rounded-lg bg-zinc-100" />
            <div className="h-3 w-32 rounded bg-zinc-100" />
          </div>
          <div className="h-6 w-4/5 rounded bg-[#eee8f0]" />
          <div className="space-y-2.5">
            {[0, 1, 2, 3].map((option) => <div key={option} className="flex min-h-12 items-center gap-3 rounded-[14px] border border-[#ece8ee] px-3">
              <div className="size-4 shrink-0 rounded-full border border-[#d5cadc]" />
              <div className="h-3 w-2/5 rounded bg-zinc-100" />
            </div>)}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <div className="h-11 w-36 rounded-lg bg-[#eadfec] sm:w-48" />
            <div className="h-11 w-28 rounded-lg bg-zinc-100 sm:w-40" />
          </div>
        </Card>
      </div>)}
      {premium && !wolfekHidden && <div className="absolute top-2 right-0 hidden w-[332px] space-y-4 rounded-3xl border border-white/80 bg-linear-to-br from-white to-[#f1eaf7] p-6 min-[1025px]:block">
        <div className="h-6 w-3/4 rounded bg-[#e6dceb]" />
        <div className="h-4 w-full rounded bg-white/80" />
        {[0, 1, 2].map((option) => <div key={option} className="h-11 rounded-xl bg-white/80" />)}
        <div className="h-12 rounded-2xl bg-white/80" />
      </div>}
  </LearningDeckLayout>
}
