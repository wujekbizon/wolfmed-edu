import { Suspense } from 'react'
import { getCurrentUser } from '@/server/user'
import { getIsPremium } from '@/server/premium'
import NaukaLayout from './NaukaLayout'
import NaukaCategoriesSection from './NaukaCategoriesSection'
import NaukaCellsSection from './NaukaCellsSection'
import NaukaLecturesSection from './NaukaLecturesSection'
import NaukaNotesSection from './NaukaNotesSection'
import NaukaFlashcardsSection from './NaukaFlashcardsSection'
import NaukaMaterialsSection from './NaukaMaterialsSection'
import NaukaWrittenWorksSection from './NaukaWrittenWorksSection'
import WrittenWorkSection from './WrittenWorkSection'
import WrittenWorkModal from './WrittenWorkModal'
import type { NaukaPageProps } from '@/types/naukaLayoutTypes'
import NaukaCategoriesSkeleton from './skeletons/NaukaCategoriesSkeleton'
import NaukaCardGridSkeleton from './skeletons/NaukaCardGridSkeleton'
import NaukaCellsSkeleton from './skeletons/NaukaCellsSkeleton'

export default async function NaukaHubContent({ searchParams }: NaukaPageProps) {
  const [user, isPremium, params] = await Promise.all([getCurrentUser(), getIsPremium(), searchParams])
  if (!user) return null
  const workId = params.tab === 'library' && params.library === 'works' && typeof params.work === 'string' ? params.work : null

  return (
    <>
      <NaukaLayout
        categories={
          <Suspense fallback={<NaukaCategoriesSkeleton />}>
            <NaukaCategoriesSection userId={user.userId} />
          </Suspense>
        }
        workspace={
          <Suspense fallback={<NaukaCellsSkeleton />}>
            <NaukaCellsSection />
          </Suspense>
        }
        library={{
            isPremium,
            notes: (
              <Suspense fallback={<NaukaCardGridSkeleton titleWidth='w-36' />}>
                <NaukaNotesSection userId={user.userId} />
              </Suspense>
            ),
            lectures: isPremium && (
              <Suspense fallback={<NaukaCardGridSkeleton titleWidth='w-36' />}>
                <NaukaLecturesSection userId={user.userId} />
              </Suspense>
            ),
            flashcards: (
              <Suspense fallback={<NaukaCardGridSkeleton titleWidth='w-24' />}>
                <NaukaFlashcardsSection userId={user.userId} />
              </Suspense>
            ),
            materials: (
              <Suspense fallback={<NaukaCardGridSkeleton titleWidth='w-44' cards={3} />}>
                <NaukaMaterialsSection userId={user.userId} />
              </Suspense>
            ),
            works: (
              <Suspense fallback={<NaukaCardGridSkeleton titleWidth='w-28' />}>
                <NaukaWrittenWorksSection userId={user.userId} />
              </Suspense>
            ),
        }}
      />
      {workId && (
        <Suspense key={workId} fallback={<WrittenWorkModal title="Moje prace"><NaukaCardGridSkeleton titleWidth="w-28" cards={1} /></WrittenWorkModal>}>
          <WrittenWorkSection userId={user.userId} workId={workId} />
        </Suspense>
      )}
    </>
  )
}
