import EgzaminAttemptsListSkeleton from '@/components/skeletons/EgzaminAttemptsListSkeleton'

export default function EgzaminContentSkeleton() {
  return (
    <div>
      <div className="mb-5 h-8 w-80 max-w-full animate-pulse rounded-lg bg-zinc-200" />
      <div className="animate-pulse rounded-2xl border border-[#e5dce9] bg-white p-5 sm:p-8">
        <div className="mb-4 h-6 w-48 rounded bg-zinc-200" />
        <div className="mb-2 h-4 max-w-2xl rounded bg-zinc-100" />
        <div className="h-4 w-2/3 max-w-xl rounded bg-zinc-100" />
        <div className="mt-4 h-10 w-44 rounded-lg bg-rose-100" />
      </div>
      <EgzaminAttemptsListSkeleton />
    </div>
  )
}
