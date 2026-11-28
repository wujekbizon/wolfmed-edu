import { ChevronRight } from 'lucide-react'
import Button from '@/components/ui/Button'
import type { OpenQuestion } from '@/types/openQuestionTypes'
import styles from './OpenQuestions.module.css'

export default function OpenQuestionItem({ item, selected, onSelect }: {
  item: OpenQuestion
  selected: boolean
  onSelect: () => void
}) {
  return <li>
    <Button id={`question-${item.id}`} variant="ghost" className={styles.row}
      aria-current={selected || undefined} onClick={onSelect}>
      <span className={styles.number}>{String(item.meta.number).padStart(2, '0')}</span>
      <span>{item.data.question}</span>
      <ChevronRight size={15} aria-hidden="true" />
    </Button>
  </li>
}
