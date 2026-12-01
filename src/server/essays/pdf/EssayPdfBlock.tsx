import { Text, View } from '@react-pdf/renderer'
import type { EssayPdfNodeProps } from '@/types/essayUiTypes'
import type { EssayLexicalNode } from '@/types/essayTypes'
import EssayPdfInline from './EssayPdfInline'
import { essayPdfStyles as styles } from './styles'

function isShortRow(row: EssayLexicalNode, budget: number) {
  const cells = row.children ?? []
  return cells.every((cell) => {
    const blocks = cell.children ?? []
    const text = blocks.flatMap((block) => block.children ?? [])
    return blocks.length <= 3 && blocks.every((block) => block.type === 'paragraph') &&
      text.every((part) => part.type === 'text') &&
      text.reduce((size, part) => size + (part.text?.length ?? 0), 0) <= budget / Math.max(1, cells.length)
  })
}

export default function EssayPdfBlock({ node, inTable, tableHeading }: EssayPdfNodeProps) {
  if (node.type === 'table') {
    const rows = node.children ?? []
    const keepHeader = rows.length >= 2 && rows[0]?.children?.some((cell) => cell.headerState) &&
      rows.slice(0, 2).every((row) => isShortRow(row, 250))
    const keepTable = tableHeading && rows.length <= 6 && rows.every((row) => isShortRow(row, 220))
    const keepFirstRow = tableHeading && rows[0] && isShortRow(rows[0], 800)
    const leadingRows = keepTable ? rows.length : keepHeader ? 2 : keepFirstRow ? 1 : 0
    const heading = tableHeading && <EssayPdfBlock node={tableHeading} />
    const renderRow = (row: EssayLexicalNode, index: number) => (
      <View key={index} style={index === 0 ? [styles.tableRow, styles.tableFirstRow] : styles.tableRow} wrap={!isShortRow(row, 800)}>
        {row.children?.map((cell, cellIndex) => (
          <View key={cellIndex} style={cell.headerState ? [styles.tableCell, styles.tableHeader] : styles.tableCell}>
            {cell.children?.map((block, blockIndex) => <EssayPdfBlock key={blockIndex} node={block} inTable />)}
          </View>
        ))}
      </View>
    )
    return (
      <View style={styles.table}>
        {leadingRows > 0 ? <View wrap={false}>{heading}{rows.slice(0, leadingRows).map(renderRow)}</View> : heading}
        {rows.slice(leadingRows).map((row, index) => renderRow(row, index + leadingRows))}
      </View>
    )
  }
  if (node.type === 'list') return (
    <View style={styles.list}>
      {node.children?.map((child, index) => (
        <View key={index} style={styles.listItem}>
          <Text style={styles.marker}>{node.listType === 'number' ? `${index + 1}.` : '•'}</Text>
          <View style={styles.itemContent}><EssayPdfBlock node={child} /></View>
        </View>
      ))}
    </View>
  )
  if (node.type === 'root') {
    const children = node.children ?? []
    const blocks = []
    for (let index = 0; index < children.length; index++) {
      const child = children[index]!
      const next = children[index + 1]
      if (child.type === 'heading' && next?.type === 'table') {
        blocks.push(<EssayPdfBlock key={index} node={next} tableHeading={child} />)
        index++
      } else {
        blocks.push(<EssayPdfBlock key={index} node={child} />)
      }
    }
    return <View>{blocks}</View>
  }
  if (node.type === 'listitem') return (
    <View>
      <Text>{node.children?.filter((child) => child.type !== 'list').map((child, index) => <EssayPdfInline key={index} node={child} />)}</Text>
      {node.children?.filter((child) => child.type === 'list').map((child, index) => <EssayPdfBlock key={index} node={child} />)}
    </View>
  )
  const style = node.type === 'heading' ? (node.tag === 'h1' ? styles.title : styles.heading)
    : node.type === 'quote' ? styles.quote : inTable ? styles.tableParagraph : styles.paragraph
  return <Text style={style} minPresenceAhead={node.type === 'heading' ? 35 : 0}><EssayPdfInline node={node} /></Text>
}
