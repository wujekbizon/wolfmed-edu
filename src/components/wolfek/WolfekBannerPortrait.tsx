import WolfekBannerAvatar from './WolfekBannerAvatar'
import WolfekAnswerText from './WolfekAnswerText'
import type { WolfekBannerPortraitProps } from '@/types/wolfekTypes'

export default function WolfekBannerPortrait({ speaking, avatarRef, gaze, following, ambientMotion }: WolfekBannerPortraitProps) {
  return (
    <div className="relative h-full w-full">
      <div ref={avatarRef} aria-hidden="true" className="relative h-full w-full [&_.wolfek-avatar-aura]:opacity-0 [&_.wolfek-avatar-shadow]:opacity-0 max-md:[&_.wolfek-face]:filter-none">
        <WolfekBannerAvatar gaze={gaze} following={following} ambientMotion={ambientMotion} />
      </div>
      {speaking && (
        <div className="absolute top-full left-1/2 z-10 mt-1 w-max -translate-x-1/2 rounded-2xl border border-white/80 bg-white/85 px-3 py-1 text-xs font-semibold text-slate-950 shadow-[0_4px_12px_rgba(15,23,42,0.2),inset_0_1px_0_rgba(255,255,255,0.9)] [&_p]:whitespace-nowrap md:px-4 md:py-1.5 md:text-sm md:backdrop-blur-md" style={{ backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.65), rgba(226,232,240,0.15))' }}>
          <span aria-hidden="true" className="absolute -top-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 rounded-[2px] border-l border-t border-white/70 bg-white/90" />
          <WolfekAnswerText text="Wolfek poleca!" characters />
        </div>
      )}
    </div>
  )
}
