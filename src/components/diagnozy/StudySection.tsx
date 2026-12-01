import DiagnozaWorkspaceHeading from './DiagnozaWorkspaceHeading'

export default function StudySection({ id, title, children }: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <article aria-labelledby={id} className="min-w-0 overflow-hidden rounded-b-2xl @min-[54rem]:flex @min-[54rem]:max-h-[max(18rem,calc(100dvh-14rem))] @min-[54rem]:flex-col @min-[54rem]:rounded-bl-none @min-[54rem]:rounded-tr-2xl">
      <DiagnozaWorkspaceHeading id={id} title={title} />
      <div key={title} role="region" aria-labelledby={id} tabIndex={0} className="break-words px-5 py-6 leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#725585] sm:px-8 @min-[54rem]:min-h-0 @min-[54rem]:overflow-y-auto @min-[54rem]:scrollbar-thin">
        {children}
      </div>
    </article>
  )
}
