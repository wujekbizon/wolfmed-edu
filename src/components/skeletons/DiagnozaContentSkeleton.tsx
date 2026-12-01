export default function DiagnozaContentSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-6 w-14 rounded-full bg-zinc-200" />
          <div className="h-3 w-40 rounded bg-zinc-200" />
        </div>
        <div className="h-7 w-2/3 rounded-lg bg-zinc-200" />
      </div>

      <div className="h-9 w-52 rounded-full bg-zinc-200 mb-6" />

      <div className="grid min-w-0 overflow-hidden rounded-2xl border border-[#e5dce9] bg-white lg:grid-cols-[minmax(16rem,30%)_minmax(0,1fr)]">
        <div className="grid grid-cols-2 gap-3 border-b border-[#e5dce9] bg-[#fbf9fc] p-5 lg:grid-cols-1 lg:border-r lg:border-b-0">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-6 w-full rounded-md bg-zinc-100" />
          ))}
        </div>
        <div className="space-y-4 p-6">
          <div className="h-6 w-40 rounded bg-zinc-200" />
          <div className="h-4 w-full rounded bg-zinc-100" />
          <div className="h-4 w-4/5 rounded bg-zinc-100" />
        </div>
      </div>
    </div>
  )
}
