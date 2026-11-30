import Policy from '@/app/_components/Policy'
import TermsHeader from '@/components/TermsHeader'
import { getPublicPageMetadata } from '@/helpers/getPublicPageMetadata'

export const metadata = getPublicPageMetadata('/polityka-prywatnosci')

export const dynamic = 'force-static'

export default function PolitykaPrywatnosciPage() {
  return (
    <>
      <TermsHeader title="Polityka prywatności" />
      <Policy />
    </>
  )
}
