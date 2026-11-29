import PanelDashboard from '@/components/PanelDashboard'
import { PANEL_COPY } from '@/constants/siteMetadata'

export const metadata = { title: PANEL_COPY.title }

export const dynamic = 'force-dynamic'

export default function PanelPage() {
  return <PanelDashboard />
}
