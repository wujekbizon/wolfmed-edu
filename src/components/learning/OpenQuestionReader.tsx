import { ArrowLeft, BookOpen } from 'lucide-react'
import Button from '@/components/ui/Button'
import type { OpenQuestionReaderProps } from '@/types/openQuestionTypes'
import styles from './OpenQuestions.module.css'

export default function OpenQuestionReader({ item, onBack }: OpenQuestionReaderProps) {
  const { data, meta } = item
  return <article className={styles.reader} aria-labelledby="open-question-heading">
    <Button onClick={onBack} variant="ghost" className={styles.back}>
      <ArrowLeft size={16} aria-hidden="true" /> Wróć do pytań
    </Button>
    <header className={styles.answerHeader}>
      <p className={styles.kicker}><BookOpen size={16} aria-hidden="true" /> Pytanie {meta.number}
        <span className={styles.subject}>{meta.topics.join(' · ')}</span>
      </p>
      <h2 id="open-question-heading" tabIndex={-1}>{data.question}</h2>
    </header>
    <div className={styles.answerScroll} role="region" aria-label="Opracowanie odpowiedzi" tabIndex={0}>
      <div className={styles.answer}>
        {data.sections.map((section) => <section key={section.heading}>
          <h3>{section.heading}</h3>
          {section.paragraphs ? <div className={styles.answerParagraphs}>
            {section.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
          </div> : section.bullets.length === 1 ? <p>{section.bullets[0]}</p> :
            <ul>{section.bullets.map((bullet, i) => <li key={i}>{bullet}</li>)}</ul>}
        </section>)}
        {data.sources.length > 0 && <footer><details>
          <summary>Źródła ({data.sources.length})</summary>
          <ul>{data.sources.map((source, i) => <li key={i}>{source}</li>)}</ul>
        </details></footer>}
      </div>
    </div>
  </article>
}
