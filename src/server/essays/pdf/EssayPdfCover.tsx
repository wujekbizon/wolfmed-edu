import { Page, Text, View } from '@react-pdf/renderer'
import type { EssayPdfCoverProps } from '@/types/essayUiTypes'
import { essayPdfStyles as styles } from './styles'

export default function EssayPdfCover({ topic, cover, fontFamily }: EssayPdfCoverProps) {
  return (
    <Page size="A4" style={[styles.page, { fontFamily }]}>
      <View style={styles.cover}>
        <View>
          {cover.institution && <Text style={styles.coverLine}>{cover.institution}</Text>}
          {cover.faculty && <Text style={styles.coverLine}>{cover.faculty}</Text>}
          {cover.course && <Text style={styles.coverLine}>{cover.course}</Text>}
        </View>
        <View>
          {cover.author && <Text style={styles.coverLine}>{cover.author}</Text>}
          <Text style={styles.coverTitle}>{topic}</Text>
        </View>
        <View>
          {cover.supervisor && <Text style={styles.coverLine}>{`Prowadzący\n${cover.supervisor}`}</Text>}
        </View>
      </View>
      <View fixed style={styles.footer}>
        <Text style={styles.pageNumber} render={({ pageNumber }) => String(pageNumber)} />
      </View>
    </Page>
  )
}
