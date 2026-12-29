import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { HOME_PROMOTION_COURSES } from '@/constants/homePromotionCourses'
import { PAYMENT_OFFERS } from '@/constants/paymentOffers'
import { formatPlnAmount } from '@/helpers/formatPlnAmount'

export default function HomeBannerOffers() {
  return (
    <div className="col-span-2 grid min-w-0 grid-cols-1 gap-2 min-[360px]:grid-cols-2 md:col-span-1 md:col-start-1 md:row-start-3">
      {HOME_PROMOTION_COURSES.map((course) => (
        <Link key={course.offerKey} href={course.href} scroll={false} className="group relative flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 transition-colors hover:border-amber-300/50 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-amber-300">
          <span className="min-w-0">
            <span className="block text-sm font-medium text-slate-200">{course.title}</span>
            <span className="block text-lg font-bold text-amber-200">{formatPlnAmount(PAYMENT_OFFERS[course.offerKey].amount)}</span>
          </span>
          <ArrowRight className="absolute right-3 bottom-3 h-4 w-4 shrink-0 text-amber-300 transition-transform group-hover:translate-x-0.5 sm:static" aria-hidden="true" />
        </Link>
      ))}
    </div>
  )
}
