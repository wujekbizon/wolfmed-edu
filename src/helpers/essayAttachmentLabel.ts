export function essayAttachmentLabel(fileName: string, index: number): string {
  return `Załącznik ${index + 1} · ${fileName.replace(/[\x00-\x1f\x7f]/g, ' ').slice(0, 160)}`
}
