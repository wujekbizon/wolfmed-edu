import { Page, Text, View } from '@react-pdf/renderer'
import type { EssayPdfCoverProps } from '@/types/essayUiTypes'
import { essayPdfStyles as styles } from './styles'

export default function EssayPdfCover({ topic, cover, fontFamily }: EssayPdfCoverProps) {
  const author = cover.author?.trim()
  const supervisor = cover.supervisor?.trim()
  const showAuthor = author && !/^(?:autor(?:ka)?|(?:nazwisko i imię|imię i nazwisko)(?: (?:autora|autorki|studenta|studentki))?)[ .:…_-]*$/iu.test(author)
  const showSupervisor = supervisor && !/^(?:prowadzący|prowadząca|promotor(?:ka)?|(?:prof\.?\s+)?dr\.?(?:\s+hab\.?)?(?:\s+n\.?\s+med\.?)?|prof\.?|mgr\.?)[ .:…_-]*$/iu.test(supervisor)
  return (
    <Page size="A4" style={[styles.page, { fontFamily }]}>
      <View style={styles.cover}>
        <View>
          {cover.institution && <Text style={styles.coverLine}>{cover.institution}</Text>}
          {cover.faculty && <Text style={styles.coverLine}>{cover.faculty}</Text>}
          {cover.course && <Text style={styles.coverLine}>{cover.course}</Text>}
        </View>
        <View>
          {showAuthor && <Text style={styles.coverLine}>{author}</Text>}
          <Text style={styles.coverTitle}>{topic}</Text>
        </View>
        <View>
          {showSupervisor && <Text style={styles.coverLine}>{`Prowadzący\n${supervisor}`}</Text>}
        </View>
      </View>
      <View fixed style={styles.footer}>
        <Text style={styles.pageNumber} render={({ pageNumber }) => String(pageNumber)} />
      </View>
    </Page>
  )
}
