import AdmZip from 'adm-zip'
import { XMLParser, XMLValidator } from 'fast-xml-parser'
import { inflateRawSync } from 'node:zlib'

export function readEssayDocxNodes(bytes: ArrayBuffer, xmlLimit: number): unknown {
  const entry = new AdmZip(Buffer.from(bytes)).getEntry('word/document.xml')
  if (!entry || entry.isDirectory || entry.header.size > xmlLimit || ![0, 8].includes(entry.header.method)) {
    throw new Error('Invalid Word document')
  }
  const compressed = entry.getCompressedData()
  const xml = (entry.header.method === 0 ? compressed : inflateRawSync(compressed, { maxOutputLength: xmlLimit })).toString('utf8')
  if (xml.length > xmlLimit || /<!DOCTYPE/i.test(xml) || XMLValidator.validate(xml) !== true) {
    throw new Error('Invalid Word document XML')
  }
  return new XMLParser({ preserveOrder: true, parseTagValue: false, trimValues: false }).parse(xml)
}
