'use client'

import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { EXAM_DURATION_MINUTES } from '@/constants/diagnozyEgzamin'
import { LoaderCircle, Play } from 'lucide-react'

export default function EgzaminStart({
  loading,
  onStart,
}: {
  loading: boolean
  onStart: () => void
}) {
  return (
    <Card variant="elevated" className="p-5 sm:p-8">
      <h2 className="text-xl font-semibold text-zinc-800">Przypadek kliniczny</h2>
      <p className="my-4 max-w-2xl leading-relaxed text-zinc-600">
        Przeczytaj wylosowany przypadek i zaplanuj opiekę. Wśród odpowiedzi są także elementy innych diagnoz.
        Wskaż na fantomie miejsca wykonania wybranych interwencji. Po {EXAM_DURATION_MINUTES} minutach egzamin zostanie oceniony automatycznie.
      </p>
      <Button onClick={onStart} disabled={loading}>
        {loading ? <LoaderCircle size={16} className="animate-spin" /> : <Play size={16} />}
        Rozpocznij egzamin
      </Button>
    </Card>
  )
}
