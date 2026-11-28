import type { LearningDeckLayoutProps } from '@/types/learningUiTypes'

export default function LearningDeckLayout({ header, children, companion, premium, wolfekHidden, loading }: LearningDeckLayoutProps) {
  const sideSpace = premium ? (wolfekHidden ? 'min-[1025px]:pr-24' : 'min-[1025px]:pr-[380px]') : ''

  return <section role={loading ? 'status' : undefined} aria-label={loading ? 'Wczytywanie testów' : undefined}
    className={`w-full min-w-0 max-w-[1500px] space-y-6 pb-24 min-[1025px]:pb-4 ${loading ? 'motion-safe:animate-pulse' : ''}`}>
    {header}
    <div id="learning-card-feed" className={`relative flex min-w-0 flex-col gap-4 scroll-mt-6 ${sideSpace}`}>
      {children}
    </div>
    {companion}
  </section>
}
