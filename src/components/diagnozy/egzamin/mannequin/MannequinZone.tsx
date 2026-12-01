import { BODY_ZONE_LABELS, type BodyZone } from '@/types/diagnozyTypes'
import type { MannequinRegion } from '@/types/mannequinTypes'

export default function MannequinZone({ region, selected, assign }: {
  region: MannequinRegion
  selected: boolean
  assign: (zone: BodyZone) => void
}) {
  const { zone, path, paired } = region
  const face = ['oczy', 'uszy', 'usta-drogi-oddechowe'].includes(zone)
  return (
    <g role="button" tabIndex={0} aria-label={BODY_ZONE_LABELS[zone]} aria-pressed={selected}
      className="cursor-pointer hover:fill-rose-200 focus-visible:fill-rose-200 focus-visible:stroke-rose-800"
      fill={selected ? '#fb7185' : face ? '#a48678' : 'inherit'}
      onClick={() => assign(zone)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          if (!event.repeat) assign(zone)
        }
      }}>
      <title>{BODY_ZONE_LABELS[zone]}</title>
      {(paired ? [false, true] : [false]).map((mirror) => (
        <g key={String(mirror)} transform={mirror ? 'translate(200 0) scale(-1 1)' : undefined}>
          {face && <path d={path} fill="transparent" stroke="transparent" strokeWidth="5" />}
          <path d={path} />
        </g>
      ))}
    </g>
  )
}
