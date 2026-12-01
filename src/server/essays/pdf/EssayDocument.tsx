import { Document, Page, Text, View } from '@react-pdf/renderer'
import type { EssayPdfDocumentProps } from '@/types/essayUiTypes'
import EssayPdfBlock from './EssayPdfBlock'
import EssayPdfCover from './EssayPdfCover'
import { essayPdfStyles as styles } from './styles'

export default function EssayDocument({ topic, root, sources, cover, fontFamily }: EssayPdfDocumentProps) {
  const first = root.children?.[0]
  const body = cover && first?.type === 'heading' && first.tag === 'h1'
    ? { ...root, children: root.children?.slice(1) ?? [] }
    : root
  return (
    <Document title={topic} language="pl">
      {cover && <EssayPdfCover topic={topic} cover={cover} fontFamily={fontFamily} />}
      <Page size="A4" style={[styles.page, { fontFamily }]}>
        <EssayPdfBlock node={body} />
        {sources.length > 0 && (
          <View>
            <Text style={styles.heading} minPresenceAhead={40}>Literatura</Text>
            {sources.map((source, index) => (
              <Text key={index} style={styles.source}>{source.label} ({source.origin === 'corpus' ? 'Baza wiedzy' : source.origin === 'note' ? 'Twoja notatka' : 'Twój materiał'})</Text>
            ))}
          </View>
        )}
        <View fixed style={styles.footer}>
          <Text style={styles.pageNumber} render={({ pageNumber }) => String(pageNumber)} />
        </View>
      </Page>
    </Document>
  )
}
