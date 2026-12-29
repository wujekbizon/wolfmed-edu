import { motion } from 'framer-motion'
import type { WolfekFaceProps } from '@/types/wolfekTypes'

export default function WolfekFestiveEyes({ id, gaze, reduced }: Pick<WolfekFaceProps, 'id' | 'gaze' | 'reduced'>) {
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-festive-iris`} cx="40%" cy="30%" r="75%">
          <stop stopColor="#34213f" />
          <stop offset=".48" stopColor="#76539d" />
          <stop offset=".8" stopColor="#b997e4" />
          <stop offset="1" stopColor="#49345e" />
        </radialGradient>
      </defs>
      <path d="M34 44q8-6 16-1m20 0q8-5 16 1" stroke="#806392" strokeWidth="2" strokeLinecap="round" />
      <g className={reduced ? undefined : 'wolfek-eyes'}>
        <ellipse cx="42" cy="57" rx="8.5" ry="9.5" fill="#fffdfb" stroke="#ac97be" strokeWidth=".8" />
        <ellipse cx="78" cy="57" rx="8.5" ry="9.5" fill="#fffdfb" stroke="#ac97be" strokeWidth=".8" />
        <motion.g style={{ x: gaze?.x ?? 0, y: gaze?.y ?? 0 }}>
          {[42, 78].map((center) => (
            <g key={center} transform={`translate(${center} 57)`}>
              <ellipse rx="4.7" ry="6.4" fill={`url(#${id}-festive-iris)`} />
              <ellipse cy="-1" rx="2.3" ry="4.1" fill="#30233e" />
              <motion.ellipse cx="-1.7" cy="-3.1" rx="1.7" ry="2.1" fill="#fff"
                animate={{ opacity: reduced ? 1 : [1, 1, .75, 1, 1] }}
                transition={{ duration: 4.2, repeat: reduced ? 0 : Infinity, times: [0, .37, .45, .6, 1], ease: 'easeInOut' }} />
              <circle cx="2.1" cy="2.5" r="1.25" fill="#f6dbff" />
              <circle cx="-1.5" cy="4.3" r=".75" fill="#fff" />
            </g>
          ))}
        </motion.g>
      </g>
    </g>
  )
}
