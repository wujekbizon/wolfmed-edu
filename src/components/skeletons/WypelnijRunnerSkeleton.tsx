import DiagnozaWorkspace from '@/components/diagnozy/DiagnozaWorkspace'

export default function WypelnijRunnerSkeleton() {
  return (
    <DiagnozaWorkspace sidebar={<div className="m-4 h-24 animate-pulse rounded-xl bg-zinc-100" />}>
      <div className="space-y-4 p-5 sm:px-8" aria-hidden="true">
        <div className="h-7 w-2/3 animate-pulse rounded-lg bg-zinc-200" />
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-10 w-full animate-pulse rounded-xl bg-zinc-100" />
        ))}
      </div>
    </DiagnozaWorkspace>
  )
}
