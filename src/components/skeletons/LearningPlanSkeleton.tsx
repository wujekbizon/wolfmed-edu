import Card from '@/components/ui/Card'

export default function LearningPlanSkeleton() {
  return <div role="status" aria-label="Wczytywanie planu nauki" className="w-full max-w-3xl motion-safe:animate-pulse">
    <Card className="space-y-2 p-5">
      <div className="h-5 w-32 rounded bg-zinc-200" />
      <div className="h-4 w-48 max-w-full rounded bg-zinc-100" />
      <div className="h-4 w-72 max-w-full rounded bg-zinc-100" />
    </Card>
  </div>
}
