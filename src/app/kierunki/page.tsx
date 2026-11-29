import KierunkiPageContent from "@/components/KieurnkiPageContent";
import { getPublicPageMetadata } from '@/helpers/getPublicPageMetadata'

export const metadata = getPublicPageMetadata('/kierunki')

export default function KierunkiPage() {
  return <KierunkiPageContent />;
}
