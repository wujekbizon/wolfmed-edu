// One row of the Przewodnik form: label cell + content cell, unlocked in order.
// The container can't clip (dropdown panels overflow it), so first/last rows
// round their own corners to match the wrapper's rounded-xl.
export default function PrzewodnikFormRow({
  label,
  active,
  first = false,
  last = false,
  children,
}: {
  label: string
  active: boolean
  first?: boolean
  last?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      className={`grid grid-cols-1 @min-[34rem]/guide:grid-cols-[minmax(8rem,24%)_minmax(0,1fr)] ${first ? '' : 'border-t border-zinc-200'} ${active ? '' : 'opacity-50'}`}
    >
      <div
        className={`break-words bg-zinc-50 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-zinc-600 @min-[34rem]/guide:border-r @min-[34rem]/guide:border-zinc-200 @min-[34rem]/guide:p-3 ${first ? 'rounded-t-xl @min-[34rem]/guide:rounded-tr-none' : ''} ${last ? '@min-[34rem]/guide:rounded-bl-xl' : ''}`}
      >
        {label}
      </div>
      <div className={`min-w-0 px-3 py-2 @min-[34rem]/guide:py-3 ${last ? 'rounded-b-xl @min-[34rem]/guide:rounded-bl-none' : ''}`}>
        {active ? (
          children
        ) : (
          <p className="text-xs text-zinc-400 italic">
            Najpierw uzupełnij poprzednie pole.
          </p>
        )}
      </div>
    </div>
  )
}
