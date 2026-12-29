import 'server-only'
import path from 'node:path'
import { Font, renderToBuffer } from '@react-pdf/renderer'
import StripeReportDocument from './StripeReportDocument'
import type { StripeReport, StripeReportPdfSecurity } from '@/types/stripeReportTypes'

Font.register({
  family: 'ReportNoto',
  src: path.join(process.cwd(), 'public/fonts/NotoSans-Regular.ttf'),
})

export async function renderStripeReport(report: StripeReport, security: StripeReportPdfSecurity) {
  return renderToBuffer(<StripeReportDocument report={report} security={security} />)
}
