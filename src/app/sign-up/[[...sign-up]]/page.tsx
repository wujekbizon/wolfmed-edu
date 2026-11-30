import { Suspense } from 'react'
import AuthPage from '@/components/auth/AuthPage'
import AuthShell from '@/components/auth/AuthShell'
import AuthFormSkeleton from '@/components/skeletons/AuthFormSkeleton'
import { NO_INDEX } from '@/constants/siteMetadata'

export const metadata = { title: 'Utwórz konto | Wolfmed Edukacja', robots: NO_INDEX }

export default function Page() {
  return (
    <AuthShell>
      <Suspense fallback={<AuthFormSkeleton mode="sign-up" />}>
        <AuthPage mode="sign-up" />
      </Suspense>
    </AuthShell>
  )
}
