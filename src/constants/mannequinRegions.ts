import type { MannequinRegion } from '@/types/mannequinTypes'

const head: MannequinRegion = {
  zone: 'glowa', path: 'M90 59 Q90 54 87 50 Q80 44 80 28 Q80 9 100 8 Q120 9 120 28 Q120 44 113 50 Q110 54 110 59 L113 65 Q100 73 87 65Z',
}
const arms: MannequinRegion = {
  zone: 'konczyny-gorne', paired: true,
  path: 'M71 66 Q60 66 56 82 L49 112 Q47 119 43 128 L32 158 Q27 162 25 171 Q23 177 27 175 L31 169 Q24 188 30 185 Q36 184 40 170 L53 144 Q60 131 61 120 L73 92Z',
}
const legs: MannequinRegion = {
  zone: 'konczyny-dolne', paired: true,
  path: 'M68 174 Q63 192 68 216 L73 246 Q70 260 74 280 L80 313 Q81 320 75 331 Q71 340 83 338 L92 336 Q96 334 92 317 L94 285 Q97 265 90 247 L99 194 L100 184Z',
}
const ears: MannequinRegion = { zone: 'uszy', paired: true, path: 'M81 29 Q74 26 76 37 Q78 45 82 41Z' }
export const frontRegions: MannequinRegion[] = [
  arms, legs, head,
  { zone: 'klatka-piersiowa', path: 'M88 60 Q82 64 69 66 Q60 70 66 88 L71 110 Q84 121 100 115 Q116 121 129 110 L134 88 Q140 70 131 66 Q118 64 112 60 Q100 69 88 60Z' },
  { zone: 'brzuch', path: 'M71 110 Q84 120 100 115 Q116 120 129 110 Q124 132 130 150 Q100 163 70 150 Q76 132 71 110Z' },
  { zone: 'miednica', path: 'M70 150 Q100 161 130 150 L133 177 Q117 178 106 192 Q100 199 94 192 Q83 178 67 177Z' },
  ears,
  { zone: 'oczy', paired: true, path: 'M84 30 Q89 25 95 30 Q90 35 84 30Z' },
  { zone: 'usta-drogi-oddechowe', path: 'M93 44 Q100 41 107 44 Q101 49 93 44Z' },
]
export const backRegions: MannequinRegion[] = [
  arms, legs, head,
  { zone: 'plecy', path: 'M88 60 Q81 64 68 66 Q60 72 66 90 Q77 122 70 150 L67 177 Q81 178 94 192 Q100 199 106 192 Q119 178 133 177 L130 150 Q123 122 134 90 Q140 72 132 66 Q119 64 112 60 Q100 65 88 60Z' },
  ears,
]
export const profileRegions: MannequinRegion[] = [
  { zone: 'konczyny-dolne', path: 'M82 171 Q74 187 82 221 L88 246 Q81 262 88 291 L94 317 L94 333 Q95 339 102 337 L123 337 Q127 332 111 326 L105 317 L106 286 Q112 257 104 246 L116 191 L113 176Z' },
  { zone: 'plecy', path: 'M94 58 Q77 63 77 91 Q76 113 81 138 Q76 155 79 174 L97 173 L99 62Z' },
  { zone: 'klatka-piersiowa', path: 'M98 61 Q115 65 117 86 Q124 102 117 115 L95 113Z' },
  { zone: 'brzuch', path: 'M95 113 L117 115 Q115 130 119 145 L116 154 L95 156Z' },
  { zone: 'miednica', path: 'M82 147 Q99 154 117 151 L118 175 Q116 189 104 193 Q80 191 77 176 Q75 158 82 147Z' },
  { zone: 'glowa', path: 'M88 63 L88 49 Q78 40 80 24 Q82 7 101 9 Q118 10 118 26 L123 36 L118 37 L117 46 Q116 55 106 53 L108 64Z' },
  { zone: 'konczyny-gorne', path: 'M85 76 Q89 65 98 72 Q104 76 101 96 L97 117 L103 153 Q109 164 105 177 Q101 182 99 173 Q96 181 94 173 L94 158 L85 128 Q82 120 84 111Z' },
  { zone: 'uszy', path: 'M94 29 Q85 25 88 37 Q92 45 96 37Z' },
  { zone: 'oczy', path: 'M108 30 Q113 26 118 30 Q113 34 108 30Z' },
  { zone: 'usta-drogi-oddechowe', path: 'M110 43 Q115 40 118 42 L117 46 Q114 46 110 43Z' },
]
