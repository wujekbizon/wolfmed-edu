import { Suspense } from 'react'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { and, eq, inArray } from 'drizzle-orm'
import AllTestsBrowse from '@/components/AllTestsBrowse'
import LearningDeckSkeleton from '@/components/skeletons/LearningDeckSkeleton'
import LearningPlanSkeleton from '@/components/skeletons/LearningPlanSkeleton'
import LearningPracticeSkeleton from '@/components/skeletons/LearningPracticeSkeleton'
import { CATEGORY_METADATA } from '@/constants/categoryMetadata'
import { db } from '@/server/db/index'
import { userCustomTests } from '@/server/db/schema'
import { getUserCustomCategoryById } from '@/server/queries'
import { checkPremiumAccessAction } from '@/actions/course-actions'
import { requireCategoryAccess } from '@/server/learning/requireCategoryAccess'
import { PracticeError } from '@/server/learning/PracticeError'
import { countOpenQuestions } from '@/server/learning/countOpenQuestions'
import type { LearningCategoryProps } from '@/types/learningPracticeTypes'
import type { Test } from '@/types/dataTypes'
import CategoryTestsContent from './CategoryTestsContent'
import LearningCategoryTabs from './LearningCategoryTabs'
import OpenQuestionsContent from './OpenQuestionsContent'
import PracticePlan from './PracticePlan'

export default async function CategoryContent({ params, searchParams }: LearningCategoryProps) {
  const { category } = await params
  // Category names can contain URL-encoded Polish characters.
  const decoded = decodeURIComponent(category)
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')
  const custom = decoded.startsWith('moje-testy__')
  if (custom) {
    if (!await checkPremiumAccessAction()) redirect('/panel/nauka')
    const categoryRow = await getUserCustomCategoryById(userId, decoded.slice('moje-testy__'.length))
    if (!categoryRow) redirect('/panel/nauka')
    const tests = categoryRow.questionIds.length ? await db.select().from(userCustomTests).where(and(
      eq(userCustomTests.userId, userId), inArray(userCustomTests.id, categoryRow.questionIds),
    )) as Test[] : []
    return <AllTestsBrowse key={`${userId}:${decoded}`} tests={tests} category={decoded} userId={userId} />
  }

  const course = CATEGORY_METADATA[decoded]?.course
  if (!course) redirect('/panel/nauka')
  try { await requireCategoryAccess(decoded) }
  catch (error) {
    if (error instanceof PracticeError) redirect('/panel/nauka')
    throw error
  }

  const [count, premium] = await Promise.all([
    countOpenQuestions(course, decoded), checkPremiumAccessAction(),
  ])
  const tests = <>
    <Suspense fallback={<LearningDeckSkeleton userId={userId} premium={premium} />}>
      <CategoryTestsContent category={decoded} userId={userId} premium={premium} />
    </Suspense>
    <Suspense fallback={<LearningPlanSkeleton />}>
      <PracticePlan params={params} searchParams={searchParams} />
    </Suspense>
  </>

  if (!count) return tests
  return <LearningCategoryTabs
    title={CATEGORY_METADATA[decoded]?.title ?? decoded.replaceAll('-', ' ')}
    tests={<div className="flex w-full flex-col items-center gap-8">{tests}</div>}
    openQuestions={
      <Suspense fallback={<LearningPracticeSkeleton />}>
        <OpenQuestionsContent course={course} category={decoded} />
      </Suspense>
    }
  />
}
