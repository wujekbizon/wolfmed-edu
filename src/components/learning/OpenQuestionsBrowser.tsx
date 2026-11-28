'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion, useReducedMotion } from 'framer-motion'
import { Menu } from 'lucide-react'
import BrowseSearchInput from '@/components/ui/BrowseSearchInput'
import Button from '@/components/ui/Button'
import DropdownSelect from '@/components/ui/DropdownSelect'
import { OPEN_QUESTIONS_STALE_TIME } from '@/constants/openQuestions'
import { filterOpenQuestions } from '@/helpers/filterOpenQuestions'
import { useDebouncedValue } from '@/hooks/useDebounceValue'
import type { OpenQuestionsBrowserProps } from '@/types/openQuestionTypes'
import OpenQuestionItem from './OpenQuestionItem'
import OpenQuestionReader from './OpenQuestionReader'
import styles from './OpenQuestions.module.css'

export default function OpenQuestionsBrowser({ category, revision, questions }: OpenQuestionsBrowserProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [reading, setReading] = useState(false)
  const [listCollapsed, setListCollapsed] = useState(false)
  const [listAnimating, setListAnimating] = useState(false)
  const reducedMotion = useReducedMotion()
  const [search, setSearch] = useState('')
  const [topic, setTopic] = useState('')
  const debouncedSearch = useDebouncedValue(search, 250).trim()
  const effectiveSearch = search ? debouncedSearch : ''
  const topics = [...new Set(questions.flatMap(({ meta }) => meta.topics))]
    .sort((a, b) => a.localeCompare(b, 'pl'))
  const topicOptions = [{ label: 'Wszystkie tematy', value: '' },
    ...topics.map((label) => ({ label, value: label }))]

  const { data: results } = useQuery({
    queryKey: ['openQuestions', category, revision, effectiveSearch, topic],
    queryFn: () => filterOpenQuestions(questions, effectiveSearch, topic),
    initialData: () => filterOpenQuestions(questions, effectiveSearch, topic),
    staleTime: OPEN_QUESTIONS_STALE_TIME,
  })
  const clearFilters = () => {
    setSearch('')
    setTopic('')
  }

  const selected = results.find((item) => item.id === selectedId) ?? results[0]
  const listLabel = listCollapsed ? 'Pokaż listę pytań' : 'Ukryj listę pytań'
  const toggleList = () => {
    setListAnimating(!reducedMotion)
    setListCollapsed(!listCollapsed)
  }
  const open = (id: string) => {
    setSelectedId(id)
    setReading(true)
    requestAnimationFrame(() => {
      const trigger = document.getElementById(`question-${id}`)
      if (!trigger?.getClientRects().length) document.getElementById('open-question-heading')?.focus()
    })
  }
  const back = () => {
    setReading(false)
    requestAnimationFrame(() => document.getElementById(`question-${selected?.id}`)?.focus())
  }

  return <section className={styles.workspace} aria-label="Pytania otwarte">
    <motion.div className={styles.shell} data-reading={reading && Boolean(selected)} data-list-collapsed={listCollapsed} data-list-animating={listAnimating}
      initial={false} animate={{ '--list-collapse': listCollapsed ? 1 : 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.34, ease: [0.32, 0.72, 0, 1] }}
      onAnimationComplete={() => setListAnimating(false)}>
      <div id="open-question-list" className={styles.list}>
        <div className={styles.tools}>
          <div className={styles.caption}>
            <h2>Pytania otwarte</h2>
            <span className={styles.count} aria-live="polite">
              {results.length === questions.length ? `${questions.length} pytań` : `${results.length} z ${questions.length}`}
            </span>
            {selected && <Button variant="ghost" size="sm" className={styles.listToggle}
              onClick={toggleList}
              aria-label={listLabel} title={listLabel} aria-expanded={!listCollapsed} aria-controls="open-question-filters open-question-results">
              <Menu size={18} aria-hidden="true" />
            </Button>}
          </div>
          <div id="open-question-filters" className={styles.filters}>
            <BrowseSearchInput value={search} onChange={setSearch} placeholder="Szukaj pytania lub odpowiedzi…" ariaLabel="Szukaj w pytaniach i odpowiedziach" />
            <DropdownSelect value={topic} onSelect={setTopic} options={topicOptions} ariaLabel="Temat pytania" />
            {(search || topic) && <Button variant="ghost" onClick={clearFilters}>Wyczyść filtry</Button>}
          </div>
        </div>
        {results.length ? <ol id="open-question-results" className={styles.items} role="list">
          {results.map((item) => <OpenQuestionItem key={item.id} item={item} selected={selected?.id === item.id} onSelect={() => open(item.id)} />)}
        </ol> : <p className={styles.empty}>Brak pytań pasujących do filtrów.</p>}
      </div>
      {selected && <OpenQuestionReader key={selected.id} item={selected} onBack={back} />}
    </motion.div>
  </section>
}