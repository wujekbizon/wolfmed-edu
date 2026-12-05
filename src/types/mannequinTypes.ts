import type { BodyZone } from './diagnozyTypes'

export type MannequinViewKey = 'front' | 'back' | 'left' | 'right'
export type MannequinRegion = { zone: BodyZone; path: string; paired?: boolean }
