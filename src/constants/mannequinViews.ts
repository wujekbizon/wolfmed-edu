import type { MannequinViewKey } from '@/types/mannequinTypes'

export const MANNEQUIN_VIEWS = {
  front: { label: 'Przód' }, back: { label: 'Tył' },
  left: { label: 'Lewy bok' }, right: { label: 'Prawy bok' },
} satisfies Record<MannequinViewKey, { label: string }>

export const MANNEQUIN_VIEW_KEYS = Object.keys(MANNEQUIN_VIEWS) as MannequinViewKey[]
