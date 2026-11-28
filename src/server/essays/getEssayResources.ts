import 'server-only'
import { getUserEnrollments } from '@/server/queries'
import { hasAccessToTier } from '@/helpers/accessTiers'
import { ESSAY_COURSES } from '@/constants/essay'
import type { EssayResources } from '@/types/essayTypes'

export async function getEssayResources(userId: string): Promise<EssayResources> {
  const enrollments = await getUserEnrollments(userId)
  return {
    userId,
    courses: ESSAY_COURSES.filter((course) => enrollments.some((entry) =>
      entry.courseSlug === course.value && hasAccessToTier(entry.accessTier, 'premium'))).map((course) => course.value),
  }
}
