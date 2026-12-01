import { StyleSheet } from '@react-pdf/renderer'

const sideMargin = 2.5 * 72 / 2.54
const leftMargin = 3.5 * 72 / 2.54

export const essayPdfStyles = StyleSheet.create({
  page: { fontSize: 12, lineHeight: 1.5, paddingTop: sideMargin, paddingRight: sideMargin, paddingBottom: sideMargin, paddingLeft: leftMargin, color: '#000000' },
  cover: { flex: 1, textAlign: 'center', justifyContent: 'space-between', paddingVertical: 36 },
  coverLine: { marginBottom: 12 },
  coverTitle: { fontWeight: 700, fontSize: 16, marginVertical: 18 },
  paragraph: { marginBottom: 8, textAlign: 'justify' },
  heading: { fontWeight: 700, fontSize: 12, marginTop: 12, marginBottom: 8 },
  title: { fontWeight: 700, fontSize: 14, marginBottom: 14 },
  quote: { paddingLeft: 14, borderLeftWidth: 2, borderLeftColor: '#a1a1aa', marginVertical: 10 },
  list: { paddingLeft: 14, marginBottom: 10 },
  listItem: { flexDirection: 'row', marginBottom: 5 },
  marker: { width: 20 },
  itemContent: { flex: 1 },
  footer: { position: 'absolute', top: 792, right: sideMargin, width: 42 },
  pageNumber: { fontSize: 12, textAlign: 'right' },
  source: { marginBottom: 5 },
  table: { marginBottom: 12 },
  tableRow: { flexDirection: 'row', borderLeftWidth: 1, borderColor: '#a1a1aa' },
  tableFirstRow: { borderTopWidth: 1 },
  tableCell: { flex: 1, padding: 5, minHeight: 25, borderColor: '#a1a1aa', borderBottomWidth: 1, borderRightWidth: 1 },
  tableHeader: { backgroundColor: '#f4f4f5', fontWeight: 700 },
  tableParagraph: { textAlign: 'left' },
})
