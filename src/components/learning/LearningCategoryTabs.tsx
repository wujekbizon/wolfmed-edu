'use client'

import { useRef } from 'react'
import { useNaukaSearchParams } from '@/hooks/useNaukaSearchParams'
import TabNavigation from '@/components/ui/TabNavigation'
import TabPanel from '@/components/ui/TabPanel'
import { CATEGORY_TESTS_TAB, OPEN_QUESTIONS_TAB } from '@/constants/openQuestions'
import type { LearningCategoryTabsProps } from '@/types/openQuestionTypes'

import styles from './OpenQuestions.module.css'

const tabGroup = 'learning-category'

const tabs = [
  { id: CATEGORY_TESTS_TAB, label: 'Testy' },
  { id: OPEN_QUESTIONS_TAB, label: 'Pytania otwarte' },
]

export default function LearningCategoryTabs({ title, tests, openQuestions }: LearningCategoryTabsProps) {
  const searchParams = useNaukaSearchParams()
  const anchorRef = useRef<HTMLDivElement>(null)
  const openQuestionsActive = searchParams.get('tab') === OPEN_QUESTIONS_TAB
  const active = openQuestionsActive ? OPEN_QUESTIONS_TAB : CATEGORY_TESTS_TAB

  const onChange = (tab: string) => {
    if (tab === active) return
    const url = new URL(window.location.href)
    if (tab === OPEN_QUESTIONS_TAB) url.searchParams.set('tab', tab)
    else url.searchParams.delete('tab')
    window.history.pushState(null, '', url)
    window.dispatchEvent(new Event('nauka-navigation'))
    const container = document.getElementById('scroll-container')
    if (container && anchorRef.current) {
      const offset = anchorRef.current.getBoundingClientRect().top - container.getBoundingClientRect().top
      if (offset < 0) container.scrollTo({ top: container.scrollTop + offset, behavior: 'instant' })
    }
  }

  return <div className={styles.categoryLayout} data-active-tab={active}>
    <h1 className="mb-4 text-2xl font-bold tracking-tight text-zinc-800 sm:text-3xl">{title}</h1>
    <div ref={anchorRef} className="mb-5 py-3 sm:mb-6">
      <div className="w-full sm:max-w-lg">
        <TabNavigation id={tabGroup} label="Materiały do nauki" options={tabs} active={active} onChange={onChange} />
      </div>
    </div>
    <TabPanel id={tabGroup} tabId={CATEGORY_TESTS_TAB} active={active === CATEGORY_TESTS_TAB}>
      {openQuestionsActive ? null : tests}
    </TabPanel>
    <TabPanel id={tabGroup} tabId={OPEN_QUESTIONS_TAB} active={active === OPEN_QUESTIONS_TAB}>
      {openQuestions}
    </TabPanel>
  </div>
}
