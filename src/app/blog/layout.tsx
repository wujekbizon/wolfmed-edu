import { requireUser } from '@/helpers/requireUser'
import { NO_INDEX } from '@/constants/siteMetadata'

export const metadata = { robots: NO_INDEX }

export default async function BlogLayout({ children }: { children: React.ReactNode }) {
  await requireUser()

  return (
    <main>
      {children}
    </main>
  )
}
